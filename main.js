const body = document.querySelector('body');

const wrapper = document.createElement('div');
wrapper.className = 'wrapper';
wrapper.style.backgroundColor = '#C4C4C4';
wrapper.style.padding = '62px 84px'
body.insertAdjacentElement("afterbegin", wrapper);

const inputContainer = document.createElement('div');
inputContainer.className = 'input-container';
inputContainer.style.fontSize = '30px';
wrapper.insertAdjacentElement('afterbegin', inputContainer);

const input = document.createElement('input');
input.className = 'input';
input.style.backgroundColor = 'white';
input.style.border = 'none';
input.style.width = '500px';
input.style.height = '61px';
input.style.fontSize = '48px';
inputContainer.insertAdjacentElement('afterbegin', input);

// поиск
function auto (userInput) {
    if (userInput === '' || userInput === null || userInput === undefined) {
        clearAutocomplete();
        return;
    }
    fetch(`https://api.github.com/search/repositories?q=${userInput}&per_page=5`)
    .then(res => {
        if (res.ok) {
            return res.json();
        } else {
            throw new Error(`Ошибка ${res.status}: ${res.statusText}`);
        }
        })
    .then(data => {
        clearAutocomplete();
        createAutocomplete(data);
    })
    .catch(error => {
        console.error('Ошибка:', error);
    });
}

function clearAutocomplete() {
    const existingContainer = document.querySelector('.complete-container');
    if (existingContainer) {
        existingContainer.remove();
    }
}

function autocomplete(fn) {
    let timeout = null;
    let savedContext = null;
    let savedArgs = null;
    function wrapper(...args) {
        savedArgs = args;
        savedContext = this;
        if (timeout !== null) {
            clearTimeout(timeout);
        }
        timeout = setTimeout(() => {
            fn.apply(savedContext, savedArgs);
            timeout = null;
            savedArgs = null;
            savedContext = null;
        }, 400)
    }
    return wrapper;
}

const debouncedAuto = autocomplete(auto);

input.addEventListener('input', function (inputVal) {
    const value = inputVal.target.value.trim();
    debouncedAuto(value);
});

// Автокомплит

function createAutocomplete (data) {
const completeContainer = document.createElement('ul');
completeContainer.className = 'complete-container';
completeContainer.style.fontSize = '30px';
completeContainer.style.listStyleType = 'none';
completeContainer.style.marginTop = '0px';
completeContainer.style.paddingInlineStart = '3px';
inputContainer.insertAdjacentElement('afterend', completeContainer);

for (let el of data.items) {
const complete = document.createElement('li');
complete.className = 'complete';
complete.style.backgroundColor = '#E3E3E3';
complete.style.width = '500px';
complete.style.height = '44px';
complete.style.boxSizing = 'border-box';
complete.style.paddingLeft = '13px';
complete.style.paddingTop = '2px';
complete.style.border = '2px solid black';
complete.style.margin = '0px';
completeContainer.insertAdjacentElement('afterbegin', complete);

const repName = document.createElement('p');
repName.style.margin = '0px';
repName.insertAdjacentText('afterbegin', `${el.name}`);
complete.insertAdjacentElement('afterbegin', repName);

// обработчик
        complete.addEventListener('mouseover', function() {
            this.style.backgroundColor = '#65CDF9';
        });

        complete.addEventListener('mouseout', function() {
            this.style.backgroundColor = '#E3E3E3';
        });

        // добавление в список
complete.addEventListener('click', function() {
    addRepository(el);
    clearAutocomplete();
    input.value = '';
})

console.log(data.items);
}
}

//список

function createListContainer() {
    const listContainer = document.createElement('div');
    listContainer.className = 'list-container';
    listContainer.style.fontSize = '24px';
    wrapper.insertAdjacentElement('beforeend', listContainer);

    const listRepositories = document.createElement('ul');
    listRepositories.className = 'list-repositories';
    listRepositories.style.listStyleType = 'none';
    listRepositories.style.paddingInlineStart = '0px';
    listContainer.insertAdjacentElement('beforeend', listRepositories);
    
    return listRepositories;
}

const listRepositories = createListContainer();

function addRepository(rep) {
const repository = document.createElement('li');
repository.className = 'repository';
repository.style.backgroundColor = '#E27BEB';
repository.style.width = '503px';
repository.style.height = '101px';
repository.style.boxSizing = 'border-box';
repository.style.padding = '8px 30px 8px 16px';
repository.style.border = '1px solid black';
repository.style.margin = '0px';
repository.style.display = 'flex';
repository.style.justifyContent = 'space-between';
listRepositories.insertAdjacentElement('afterbegin', repository);

const textWrapper = document.createElement('div');
textWrapper.className = 'text-wrapper';
textWrapper.style.display = 'flex';
textWrapper.style.flexDirection = 'column';
textWrapper.style.rowGap = '1px';
repository.insertAdjacentElement('afterbegin', textWrapper);

const pName = document.createElement('p');
pName.style.margin = '0px';
textWrapper.insertAdjacentElement('afterbegin', pName);
const pOwner = pName.cloneNode(true);
pOwner.insertAdjacentText('afterbegin', `Owner: ${rep.owner.login}`);
textWrapper.insertAdjacentElement('beforeend', pOwner);
const pStars = pName.cloneNode(true);
pStars.insertAdjacentText('afterbegin', `Stars: ${rep.stargazers_count}`);
textWrapper.insertAdjacentElement('beforeend', pStars);
pName.insertAdjacentText('afterbegin', `Name: ${rep.name}`);

// кнопка удаления
const closeBtn = document.createElement('a');
closeBtn.className = 'close-btn';
closeBtn.setAttribute('src', '#');
repository.insertAdjacentElement('beforeend', closeBtn);

const line = document.createElement('div');
line.style.backgroundColor = '#FF0000';
line.style.width = '4px';
line.style.height = '50px';
line.style.transform = 'translateY(18px) translateX(-15px) rotate(45deg)';
line.className = 'line-45';
closeBtn.insertAdjacentElement('beforeend', line);
const cloneLine = line.cloneNode(true);
cloneLine.style.transform = 'translateY(-32px) translateX(-15px) rotate(135deg)';
closeBtn.insertAdjacentElement('beforeend', cloneLine);

// удаление
closeBtn.addEventListener('click', function(e) {
    e.preventDefault();
    repository.remove();
})
}